# Local permission test: runs every migration + the seed on an embedded Postgres (with stand-ins for Supabase auth/storage) and checks who can read/write what.
# pip install pgserver "psycopg[binary]"   then from the project root:  python supabase/tests/permissions_test.py
# (pg_trgm is not bundled with pgserver, so the trigram indexes are swapped for btree in this test only.)
import pgserver, psycopg, glob, uuid, re, shutil, sys
shutil.rmtree("/tmp/pgtest2", ignore_errors=True)
srv = pgserver.get_server("/tmp/pgtest2", cleanup_mode="stop")
uri = srv.get_uri()
admin = psycopg.connect(uri, autocommit=True)

# ---- Stand-in for the Supabase platform ----
admin.execute("""
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create schema storage; create schema extensions;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}'::jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text);
alter table storage.objects enable row level security;
grant usage on schema public, auth, storage, extensions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
grant select, insert, update, delete on storage.objects to authenticated; grant select on storage.buckets to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
""")

def run_file(path, strip_trgm=False):
    sql = open(path).read()
    if strip_trgm: return
    admin.execute(sql)

for f in sorted(glob.glob("supabase/migrations/*.sql")):
    if f.endswith("_search_indexes.sql"):
        # pg_trgm is not bundled in this embedded Postgres: syntax-check with btree instead
        sql = open(f).read().replace("create extension if not exists pg_trgm with schema extensions;","").replace("using gin","using btree").replace("extensions.gin_trgm_ops","text_pattern_ops")
        admin.execute(sql)
    else:
        admin.execute(open(f).read())
    print("OK  ", f.split("/")[-1])
admin.execute(open("supabase/seed.sql").read()); admin.execute(open("supabase/seed.sql").read())   # twice: must be idempotent
print("OK   seed.sql (ran twice)")

def one(sql, *a): return admin.execute(sql, a).fetchone()[0]
print("products:", one("select count(*) from public.products"), "| categories:", one("select count(*) from public.product_categories"),
      "| settings:", one("select count(*) from public.site_settings"), "| buckets:", one("select count(*) from storage.buckets"))

# ---- users ----
def mk_user(role, email):
    uid = admin.execute("insert into auth.users (email, raw_user_meta_data) values (%s, '{\"full_name\":\"T\"}') returning id", (email,)).fetchone()[0]
    if role != "customer": admin.execute("update public.profiles set role=%s where id=%s", (role, uid))   # as superuser, uid() is null: allowed
    return str(uid)
U = {r: mk_user(r, f"{r}@t.co") for r in ("customer","editor","admin")}
print("profiles auto-created:", one("select count(*) from public.profiles"), "(expected 3)")

results = []
def attempt(label, role, sql, expect, params=()):
    """expect: 'ok' | 'denied' | int row count for selects"""
    conn = psycopg.connect(uri); 
    try:
        cur = conn.cursor()
        cur.execute(f"set role {'anon' if role=='anon' else 'authenticated'}")
        if role != "anon": cur.execute("select set_config('request.jwt.claim.sub', %s, false)", (U[role],))
        try:
            cur.execute(sql, params)
            got = cur.fetchall() if cur.description else None
            outcome = len(got) if got is not None else "ok"
            if got is None and cur.rowcount == 0 and sql.strip().lower().startswith(("update","delete")): outcome = "denied"   # RLS filtered every row
        except psycopg.errors.InsufficientPrivilege as e: outcome = "denied-by-trigger" if "Only an admin" in str(e) else "denied"
        except psycopg.errors.Error as e: outcome = f"error:{type(e).__name__}"
        ok = (outcome == expect)
        results.append(ok); print(("PASS " if ok else "FAIL ") + f"{label} -> {outcome}" + ("" if ok else f" (expected {expect})"))
    finally:
        conn.rollback(); conn.close()

# seed one published + one draft dog, as superuser
dog_pub = str(one("insert into public.dogs (slug,name,breed,gender,date_of_birth,is_published) values ('simba','Simba','Boerboel','male','2026-09-01',true) returning id"))
dog_draft = str(one("insert into public.dogs (slug,name,breed,gender,date_of_birth,is_published) values ('draft-dog','Draft','Boerboel','female','2026-09-01',false) returning id"))
admin.execute("insert into public.dog_images (dog_id, storage_path, is_primary) values (%s,'a/1.jpg',true), (%s,'b/1.jpg',true)", (dog_pub, dog_draft))
brd = str(one("insert into public.breeders (name) values ('B1') returning id")); admin.execute("insert into public.breeder_contacts (breeder_id, phone) values (%s,'0700')", (brd,))
admin.execute("insert into public.contact_enquiries (type,name,email,message) values ('contact','A','a@a.co','hi')")

print("\n--- Public (anon) ---")
attempt("anon sees only published dogs",              "anon", "select id from public.dogs", 1)
attempt("anon sees images of published dog only",     "anon", "select id from public.dog_images", 1)
attempt("anon sees published products",               "anon", "select id from public.products", 10)
attempt("anon sees site settings",                    "anon", "select key from public.site_settings", 10)
attempt("anon cannot read breeder contacts",          "anon", "select * from public.breeder_contacts", "denied")
attempt("anon cannot read enquiries",                 "anon", "select * from public.contact_enquiries", "denied")
attempt("anon cannot create a dog",                   "anon", "insert into public.dogs (slug,name,breed,gender,date_of_birth) values ('x','x','x','male','2026-01-01')", "denied")
attempt("anon cannot change a price",                 "anon", "update public.products set price_kes = 1", "denied")
attempt("anon can submit contact enquiry",            "anon", "insert into public.contact_enquiries (type,name,email,message) values ('contact','Jo','jo@x.co','Hello')", "ok")
attempt("anon can subscribe to newsletter",           "anon", "insert into public.contact_enquiries (type,email) values ('newsletter','n@x.co')", "ok")
attempt("anon cannot self-mark enquiry as handled",   "anon", "insert into public.contact_enquiries (type,email,status) values ('newsletter','z@x.co','handled')", "denied")
attempt("contact enquiry needs a message",            "anon", "insert into public.contact_enquiries (type,name,email) values ('contact','Jo','jo@x.co')", "error:CheckViolation")
attempt("bad email rejected",                         "anon", "insert into public.contact_enquiries (type,email) values ('newsletter','not-an-email')", "error:CheckViolation")
admin.execute("insert into public.contact_enquiries (type,email) values ('newsletter','dup@x.co')")
attempt("duplicate newsletter email rejected",        "anon", "insert into public.contact_enquiries (type,email) values ('newsletter','DUP@x.co')", "error:UniqueViolation")

attempt("anon can read public breeder columns",       "anon", "select id, name, is_verified from public.breeders", 1)
attempt("anon cannot read verification notes",        "anon", "select verification_notes from public.breeders", "denied")
attempt("anon cannot SELECT * from breeders",         "anon", "select * from public.breeders", "denied")
attempt("editor can read verification notes",         "editor", "select verification_notes from public.breeders", 1)

print("\n--- Customer (signed in, no staff role) ---")
attempt("customer cannot create a product",           "customer", "insert into public.products (slug,name) values ('hack','Hack')", "denied")
attempt("customer sees only published dogs",          "customer", "select id from public.dogs", 1)
attempt("customer can read own profile only",         "customer", "select id from public.profiles", 1)
attempt("customer cannot promote self to admin",      "customer", "update public.profiles set role='admin' where id=%s", "denied-by-trigger", (U["customer"],))
attempt("customer cannot read enquiries",             "customer", "select * from public.contact_enquiries", 0)

print("\n--- Editor ---")
attempt("editor sees draft dogs too",                 "editor", "select id from public.dogs", 2)
attempt("editor can create a dog",                    "editor", "insert into public.dogs (slug,name,breed,gender,date_of_birth) values ('new-dog','N','Boerboel','male','2026-10-01')", "ok")
attempt("editor can create a product",                "editor", "insert into public.products (slug,name,price_kes) values ('new-prod','New',100)", "ok")
attempt("editor can read breeder contacts",           "editor", "select * from public.breeder_contacts", 1)
attempt("editor can read enquiries",                  "editor", "select * from public.contact_enquiries", 2)
attempt("editor cannot edit site settings",           "editor", "update public.site_settings set value='\"x\"' where key='phone'", "denied")
attempt("editor cannot verify a breeder",             "editor", "update public.breeders set is_verified=true, verification_notes='x'", "denied-by-trigger")
attempt("editor cannot change roles",                 "editor", "update public.profiles set role='admin' where id=%s", "denied-by-trigger", (U["editor"],))
attempt("editor can upload a dog image to storage",   "editor", "insert into storage.objects (bucket_id,name) values ('dog-images','a/2.jpg')", "ok")
attempt("editor cannot upload outside the buckets",   "editor", "insert into storage.buckets (id,name) values ('x','x')", "denied")
attempt("documented vaccination needs details",       "editor", "insert into public.dogs (slug,name,breed,gender,date_of_birth,vaccination_documented) values ('v','V','B','male','2026-10-01',true)", "error:CheckViolation")
attempt("slug must be url-safe",                      "editor", "insert into public.dogs (slug,name,breed,gender,date_of_birth) values ('Bad Slug','V','B','male','2026-10-01')", "error:CheckViolation")
attempt("negative price rejected",                    "editor", "insert into public.products (slug,name,price_kes) values ('neg','N',-5)", "error:CheckViolation")
attempt("publishing a post stamps its date",          "editor", "insert into public.blog_posts (slug,title,status) values ('p1','P','published')", "ok")

print("\n--- Admin ---")
attempt("admin can verify a breeder (with notes)",    "admin", "update public.breeders set is_verified=true, verification_notes='Visited site 2026-12-01'", "ok")
attempt("verification without notes rejected",        "admin", "update public.breeders set is_verified=true", "error:CheckViolation")
attempt("admin can edit site settings",               "admin", "update public.site_settings set value='\"0799 110 004\"' where key='phone'", "ok")
attempt("admin can promote a user",                   "admin", "update public.profiles set role='editor' where id=%s", "ok", (U["customer"],))
attempt("admin can read all profiles",                "admin", "select id from public.profiles", 3)
attempt("admin can use set_primary_dog_image",        "admin", "select public.set_primary_dog_image((select id from public.dog_images limit 1))", 1)

# storage anon
attempt("anon cannot list/upload storage objects",    "anon", "insert into storage.objects (bucket_id,name) values ('dog-images','evil.jpg')", "denied")

# data-level checks as superuser
print("\n--- Data rules ---")
admin.execute("update public.breeders set is_verified=true, verification_notes='ok'")
print("PASS verified_at auto-stamped" if one("select verified_at is not null from public.breeders") else "FAIL verified_at"); results.append(bool(one("select verified_at is not null from public.breeders")))
admin.execute("update public.breeders set is_verified=false")
v = one("select verified_at is null from public.breeders"); print(("PASS" if v else "FAIL"), "unverify clears verified_at"); results.append(v)
try:
    admin.execute("insert into public.dog_images (dog_id, storage_path, is_primary) values (%s,'a/9.jpg',true)", (dog_pub,)); print("FAIL two primary images allowed"); results.append(False)
except psycopg.errors.UniqueViolation: print("PASS only one primary image per dog"); results.append(True)
n = one("select count(*) from public.products p join public.product_categories c on c.id=p.category_id where c.slug='treats'")
print(("PASS" if n==2 else "FAIL"), "treats category has 2 products:", n); results.append(n==2)

print(f"\n{sum(results)}/{len(results)} checks passed"); sys.exit(0 if all(results) else 1)
