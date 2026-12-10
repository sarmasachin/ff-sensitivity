/**
 * No-guess audit: why Compare table looks duplicated.
 */
import * as fs from 'fs';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';

const ROOT = path.join(__dirname, '../..');
const prisma = new PrismaClient();

function read(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

async function main() {
  const checks: Record<string, boolean> = {};
  const notes: string[] = [];

  const service = read('api/src/compare/compare.service.ts');
  const screen = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/CompareSensitivityScreen.kt',
  );
  const comps = read(
    'app/src/main/java/com/ffsensitivity/app/presentation/screens/CompareSensitivityComponents.kt',
  );

  checks.api_newest_rows_not_distinct =
    /ORDER BY sc\.created_at DESC/.test(service) &&
    /LIMIT \$\{LIST_ROWS\}/.test(service) &&
    !/DISTINCT ON \(sc\.user_id\)/.test(service);
  checks.ui_single_table_branch =
    /when \(savedViewMode\) \{[\s\S]*?ALL_IN_ONE[\s\S]*?CompareSavedSensiTable[\s\S]*?PER_PLAYER[\s\S]*?CompareSavedPerPlayerTables/.test(
      screen,
    );
  checks.ui_replaces_list_not_append =
    /sharedEntries = payload\.items/.test(screen) &&
    !/sharedEntries \+/.test(screen) &&
    !/sharedEntries\.add/.test(screen);
  checks.ui_renders_table_once_per_mode =
    (screen.match(/CompareSavedSensiTable\(/g) || []).length === 1 &&
    (comps.match(/fun CompareSavedSensiTable/g) || []).length === 1;

  const listLike = await prisma.$queryRawUnsafe<
    Array<{
      display_name: string;
      user_id: string;
      actual_general: number;
      actual_red_dot: number;
      actual_fire_button: number;
    }>
  >(`
    SELECT
      u.display_name,
      sc.user_id::text AS user_id,
      sc.actual_general,
      sc.actual_red_dot,
      sc.actual_fire_button
    FROM sensitivity_compares sc
    JOIN users u ON u.id = sc.user_id
    WHERE u.email NOT LIKE 'e2e.promax.%'
      AND u.google_sub NOT LIKE 'e2e-promax-%'
      AND u.display_name NOT IN (
        'ProMax Peer A',
        'ProMax Peer B',
        'ProMax E2E Viewer'
      )
    ORDER BY sc.created_at DESC
    LIMIT 50
  `);

  const byName: Record<string, number> = {};
  const bySensi: Record<string, number> = {};
  const byUser = new Set<string>();
  for (const r of listLike as Array<{
    display_name: string;
    user_id: string;
    actual_general: number;
    actual_red_dot: number;
    actual_fire_button: number;
  }>) {
    const name = (r.display_name || 'Player').trim() || 'Player';
    byName[name] = (byName[name] || 0) + 1;
    byUser.add(r.user_id);
    const sk = `${r.actual_general}|${r.actual_red_dot}|${r.actual_fire_button}`;
    bySensi[sk] = (bySensi[sk] || 0) + 1;
  }

  const repeatedNames = Object.entries(byName)
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1]);
  const repeatedSensi = Object.entries(bySensi)
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1]);

  const rowCount = (listLike as unknown[]).length;
  checks.list_at_most_50 = rowCount <= 50;

  notes.push(
    `Newest-50 rows=${rowCount}, distinct user_ids=${byUser.size}`,
  );
  notes.push(
    `Repeated display names: ${JSON.stringify(repeatedNames.slice(0, 5))}`,
  );
  notes.push(
    `Repeated sensi fingerprints: ${JSON.stringify(repeatedSensi.slice(0, 5))}`,
  );
  notes.push(
    'Same name can appear more than once: the table shows the newest 50 saves, not one row per user. Older saves stay in the database.',
  );

  const failed = Object.entries(checks)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  const ok = failed.length === 0;
  console.log(
    JSON.stringify(
      { ok, failed, counts: { total: Object.keys(checks).length, passed: Object.keys(checks).length - failed.length, failed: failed.length }, checks, notes },
      null,
      2,
    ),
  );
  console.log(ok ? 'COMPARE_TABLE_DUP_OK' : 'COMPARE_TABLE_DUP_FAIL');
  await prisma.$disconnect();
  process.exit(ok ? 0 : 1);
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
