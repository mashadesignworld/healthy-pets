import Link from "next/link";
import { Search } from "lucide-react";

type Values = { q?: string; breed?: string; age?: string; gender?: string; location?: string; availability?: string; type?: string; min?: number; max?: number };
const field = "h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink";

export function DogFilters({ breeds, locations, values }: { breeds: string[]; locations: string[]; values: Values }) {
  return (
    <form action="/dogs" method="get" className="grid gap-3 rounded-2xl bg-soft p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative sm:col-span-2">
        <label htmlFor="d-q" className="sr-only">Search</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="d-q" name="q" defaultValue={values.q} placeholder="Search by name or breed" className={`${field} pl-9`} />
      </div>
      <div>
        <label htmlFor="d-breed" className="sr-only">Breed</label>
        <select id="d-breed" name="breed" defaultValue={values.breed ?? ""} className={field}>
          <option value="">All breeds</option>
          {breeds.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="d-age" className="sr-only">Age</label>
        <select id="d-age" name="age" defaultValue={values.age ?? ""} className={field}>
          <option value="">Any age</option>
          <option value="puppy">Puppy (under 1 year)</option>
          <option value="adult">Adult (1–7 years)</option>
          <option value="senior">Senior (7+ years)</option>
        </select>
      </div>
      <div>
        <label htmlFor="d-gender" className="sr-only">Gender</label>
        <select id="d-gender" name="gender" defaultValue={values.gender ?? ""} className={field}>
          <option value="">Any gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>
      <div>
        <label htmlFor="d-loc" className="sr-only">Location</label>
        <select id="d-loc" name="location" defaultValue={values.location ?? ""} className={field}>
          <option value="">Any location</option>
          {locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="d-avail" className="sr-only">Availability</label>
        <select id="d-avail" name="availability" defaultValue={values.availability ?? ""} className={field}>
          <option value="">Any availability</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
      </div>
      <div>
        <label htmlFor="d-type" className="sr-only">Listing type</label>
        <select id="d-type" name="type" defaultValue={values.type ?? ""} className={field}>
          <option value="">For sale and adoption</option>
          <option value="sale">For sale</option>
          <option value="adoption">Adoption</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="d-min" className="sr-only">Minimum price (KES)</label>
          <input id="d-min" name="min" type="number" min="0" inputMode="numeric" defaultValue={values.min} placeholder="Min KES" className={field} />
        </div>
        <div>
          <label htmlFor="d-max" className="sr-only">Maximum price (KES)</label>
          <input id="d-max" name="max" type="number" min="0" inputMode="numeric" defaultValue={values.max} placeholder="Max KES" className={field} />
        </div>
      </div>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-4 lg:justify-end">
        <button type="submit" className="h-11 flex-1 rounded-full bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-700 lg:flex-none">Apply filters</button>
        <Link href="/dogs" className="grid h-11 place-items-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-brand hover:border-brand">Clear</Link>
      </div>
    </form>
  );
}
