// "Key spots on every map at a glance" for /maps/: the survey's own numbers
// per region, so the table never drifts from the map lookup table above it.
import { REGIONS, regionContainerTotal as containerTotal } from "@/lib/data/game";

export function MapsAtAGlance() {
  return (
    <div className="table-wrap">
      <table className="data-table" data-table="maps-at-a-glance">
        <thead>
          <tr>
            <th scope="col">Map</th>
            <th scope="col">Extraction points</th>
            <th scope="col">Where the dirigibles cluster</th>
            <th scope="col">Dungeon</th>
            <th scope="col">Named loot spots</th>
          </tr>
        </thead>
        <tbody>
          {REGIONS.map((region) => (
            <tr key={region.id}>
              <th scope="row">{region.name}</th>
              <td>{region.extractionPoints}</td>
              <td>{region.extractionNote}</td>
              <td>{region.dungeon.name}</td>
              <td>
                <a href="/maps/#explorer">{region.landmarks.length} surveyed spots</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="table-note">
        Counts are from the site's own map survey; a share of containers is never a drop chance. The full loot
        numbers sit in the <a href="/maps/#explorer">map lookup table</a>.
      </p>
    </div>
  );
}
