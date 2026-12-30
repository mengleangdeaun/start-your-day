export interface Person {
  id: number;
  full_name: string;
  employee_id: string;
  profile_image_url: string | null;
  designation: string;
  branch: string;
  is_top_management: boolean;
  /** The main manager first */
  manager_ids: number[];
}

export interface TeamChange {
  employee_ids: number[];
  /** The team they leave */
  from_manager_id?: number;
  /** The team they join */
  to_manager_id?: number;
}

export function buildChart(list: Person[]) {
  const people = [...list].sort((a, b) => a.full_name.localeCompare(b.full_name));
  const byId = new Map(people.map((person) => [person.id, person]));
  // A manager who left the company is not in the list
  const managersOf = (person: Person) =>
    person.manager_ids.filter((id) => id !== person.id).flatMap((id) => byId.get(id) ?? []);

  const teams = new Map<number, Person[]>();
  for (const person of people)
    for (const { id } of managersOf(person)) teams.set(id, [...(teams.get(id) ?? []), person]);

  const reached = new Set<number>();
  const reach = (person: Person) => {
    if (reached.has(person.id)) return;
    reached.add(person.id);
    teams.get(person.id)?.forEach(reach);
  };
  const roots = people.filter((person) => managersOf(person).length === 0);
  roots.forEach(reach);
  // People who manage each other are under nobody. They must not be missing from the page.
  for (const person of people)
    if (!reached.has(person.id)) {
      roots.push(person);
      reach(person);
    }

  const isTop = (person: Person) => person.is_top_management || teams.has(person.id);
  return {
    people,
    managersOf,
    teams,
    top: roots.filter(isTop),
    /** They have no manager and no team */
    alone: roots.filter((person) => !isTop(person)),
  };
}
export type Chart = ReturnType<typeof buildChart>;

/**
 * The people that match, with everyone above them so that their place is clear. Null without a filter.
 * One chosen person also comes with their team.
 */
export function findInChart({ people, managersOf, teams }: Chart, search: string, personId?: number) {
  const text = search.trim().toLowerCase();
  if (!text && !personId) return null;

  const found = new Set<number>();
  const add = (person: Person) => {
    if (found.has(person.id)) return;
    found.add(person.id);
    managersOf(person).forEach(add);
  };
  for (const person of people) {
    if (personId && person.id !== personId) continue;
    if ([person.full_name, person.employee_id, person.designation, person.branch].some((value) => value.toLowerCase().includes(text)))
      add(person);
  }
  if (personId && found.size) teams.get(personId)?.forEach(({ id }) => found.add(id));
  return found;
}
