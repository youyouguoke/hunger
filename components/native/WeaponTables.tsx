// Tables for /items/ built from the item compendium itself: nothing here is
// hand-copied, so a corrected stat in lib/data/items.ts moves the tables too.
import { ITEMS, type Item } from "@/lib/data/items";
import { STEAM_PAGE } from "@/lib/data/game";
import { formatDate } from "./SectionList";

const WEAPON_CATEGORIES = ["Ranged weapon", "Melee weapon", "Trap & explosive", "Ammunition"];

const stat = (item: Item, labels: string[]) =>
  item.stats.find((s) => labels.includes(s.label))?.value ?? "";

const RANGE: Record<string, string[]> = {
  "Ranged weapon": ["Effective range", "Maximum range"],
  "Melee weapon": ["Reach"],
  "Trap & explosive": ["Blast radius"],
  Ammunition: [],
};
const CADENCE: Record<string, string[]> = {
  "Ranged weapon": ["Rate of fire", "Fire rate"],
  "Melee weapon": ["Swing time"],
  "Trap & explosive": ["Dig time"],
  Ammunition: [],
};
const RELOAD: Record<string, string[]> = {
  "Ranged weapon": ["Reload"],
  "Melee weapon": [],
  "Trap & explosive": [],
  Ammunition: [],
};

const weaponItems = () => ITEMS.filter((item) => WEAPON_CATEGORIES.includes(item.category));

const DASH = (
  <span role="img" aria-label="not listed">
    —
  </span>
);

function cell(value: string) {
  return value ? value : DASH;
}

/** "Weapon families at a glance": who makes what, out of which ammo. */
export function WeaponFamiliesTable() {
  const weapons = weaponItems();
  const families: { family: string; members: Item[]; note: string }[] = [
    {
      family: "Muzzle-loading firearms",
      members: weapons.filter((i) => i.category === "Ranged weapon" && i.slug !== "belier"),
      note: "One shot per reload; fed by powder and round shot.",
    },
    {
      family: "Repeater",
      members: weapons.filter((i) => i.slug === "belier"),
      note: "Magazine-fed; its figures are still marked unconfirmed.",
    },
    {
      family: "Melee weapons",
      members: weapons.filter((i) => i.category === "Melee weapon"),
      note: "No powder, no ammo; swing time is the stat to compare.",
    },
    {
      family: "Traps and explosives",
      members: weapons.filter((i) => i.category === "Trap & explosive"),
      note: "Crafted only; never found in a container.",
    },
    {
      family: "Ammunition",
      members: weapons.filter((i) => i.category === "Ammunition"),
      note: "What the firearms above consume.",
    },
  ];
  return (
    <div className="table-wrap">
      <table className="data-table" data-table="weapon-families">
        <thead>
          <tr>
            <th scope="col">Weapon family</th>
            <th scope="col">Hunger game weapons in it</th>
            <th scope="col">What defines it</th>
          </tr>
        </thead>
        <tbody>
          {families.map((f) => (
            <tr key={f.family}>
              <th scope="row">{f.family}</th>
              <td>
                {f.members.map((m, i) => (
                  <span key={m.slug}>
                    {i > 0 ? ", " : ""}
                    <a href={`/items/${m.slug}/`}>{m.name}</a>
                  </span>
                ))}
              </td>
              <td>{f.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="table-note">
        Family grouping follows the item compendium; every name links to that weapon's own page.
      </p>
    </div>
  );
}

/** "Damage, fire rate and range comparison table": hunger weapon stats side by side. */
export function WeaponStatsTable() {
  const weapons = weaponItems();
  const latest = weapons.map((w) => w.observedAt).sort().at(-1) ?? "";
  return (
    <div className="table-wrap">
      <table className="data-table" data-table="weapon-stats">
        <thead>
          <tr>
            <th scope="col">Weapon</th>
            <th scope="col">Family</th>
            <th scope="col">Rarity</th>
            <th scope="col">Damage</th>
            <th scope="col">Rate of fire / swing</th>
            <th scope="col">Range</th>
            <th scope="col">Reload</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {weapons.map((item) => (
            <tr key={item.slug}>
              <th scope="row">
                <a href={`/items/${item.slug}/`}>{item.name}</a>
              </th>
              <td>{item.category}</td>
              <td>{item.rarity}</td>
              <td>{cell(stat(item, ["Damage", "Blast damage", "Melee damage", "Load"]))}</td>
              <td>{cell(stat(item, CADENCE[item.category]))}</td>
              <td>{cell(stat(item, RANGE[item.category]))}</td>
              <td>{cell(stat(item, RELOAD[item.category]))}</td>
              <td>{item.status === "unconfirmed" ? "Unconfirmed" : "Working"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="table-note">
        Every figure is the compendium's own; a dash means the site lists no value for that stat, not zero.
        Rows marked unconfirmed come from beta endgame reports. Last checked {formatDate(latest)} against{" "}
        <a href={STEAM_PAGE} rel="nofollow noopener" target="_blank">
          the HUNGER Steam page
        </a>
        .
      </p>
    </div>
  );
}
