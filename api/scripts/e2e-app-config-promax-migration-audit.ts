/**
 * E2E: app_config.promax_json migration vs Prisma schema vs service wiring.
 * Also flags other AppConfig columns that might lack migrations.
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.join(__dirname, '../..');
const API = path.join(ROOT, 'api');

function read(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function listMigrations(): string[] {
  const dir = path.join(API, 'prisma/migrations');
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

function allMigrationSql(): string {
  return listMigrations()
    .map((name) => {
      const p = path.join(API, 'prisma/migrations', name, 'migration.sql');
      return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
    })
    .join('\n');
}

function main() {
  const checks: Record<string, boolean> = {};
  const detail: Record<string, unknown> = {};
  const notes: string[] = [];

  const schema = read('api/prisma/schema.prisma');
  const svc = read('api/src/app-config/app-config.service.ts');
  const promaxMod = read('api/src/app-config/app-config-promax.ts');
  const ads = read('api/src/app-config/app-config-ads.ts');
  const migName = '20261125050000_app_config_promax_json';
  const migPath = `api/prisma/migrations/${migName}/migration.sql`;
  const migSql = fs.existsSync(path.join(ROOT, migPath))
    ? read(migPath)
    : '';
  const allSql = allMigrationSql();

  // Schema
  checks.schema_has_promaxJson = /promaxJson\s+Json/.test(schema);
  checks.schema_maps_promax_json = /@map\("promax_json"\)/.test(schema);
  checks.schema_soft_update = /softUpdatePrompt/.test(schema);
  checks.schema_ads_json = /adsJson\s+Json/.test(schema);

  // Migration present + correct
  checks.migration_folder_exists = migSql.length > 0;
  checks.migration_adds_promax_json =
    /ADD COLUMN IF NOT EXISTS "promax_json"/.test(migSql) ||
    /ADD COLUMN "promax_json"/.test(migSql);
  checks.migration_jsonb = /JSONB/.test(migSql);
  checks.migration_default_object = /DEFAULT\s+'\{\}'/.test(migSql);
  checks.migration_not_null = /NOT NULL/.test(migSql);

  // Historical gap: before this migration, no promax in any SQL
  const sqlWithoutNew = allSql.replace(migSql, '');
  checks.historical_gap_confirmed = !/promax_json/.test(sqlWithoutNew);
  checks.now_in_all_migrations = /promax_json/.test(allSql);

  // Soft update / ads already migrated
  checks.soft_update_migrated = /soft_update_prompt/.test(allSql);
  checks.ads_json_migrated = /ads_json/.test(allSql);

  // Service wiring
  checks.svc_selects_promax =
    /promaxJson/.test(svc) && /adsJson/.test(svc);
  checks.svc_ensure_defaults_promax =
    /promaxJson:\s*DEFAULT_PROMAX_CONFIG/.test(svc);
  checks.svc_admin_ads_normalize = /normalizeAdsConfig\(row\.adsJson\)/.test(
    svc,
  );
  checks.svc_public_live = /async publicLive\(/.test(svc);
  checks.svc_toBundle_ads = /ads:\s*normalizeAdsConfig\(row\.adsJson\)/.test(
    svc,
  );
  checks.premium_in_ads_normalize =
    /premium:\s*normalizePlacement\(root\.premium/.test(ads);
  checks.promax_module_exists = /DEFAULT_PROMAX_CONFIG/.test(promaxMod);

  // AppConfig model fields → must appear in some migration (map names)
  const fieldMaps: Array<[string, string]> = [
    ['maintenance_mode', 'maintenanceMode'],
    ['soft_update_prompt', 'softUpdatePrompt'],
    ['features_json', 'featuresJson'],
    ['navigation_json', 'navigationJson'],
    ['ads_json', 'adsJson'],
    ['promax_json', 'promaxJson'],
    ['play_store_url', 'playStoreUrl'],
  ];
  const missingMaps: string[] = [];
  for (const [col] of fieldMaps) {
    const ok = allSql.includes(col) || col === 'promax_json'; // covered by new mig check
    if (!allSql.includes(col)) missingMaps.push(col);
    checks[`col_migrated_${col}`] = allSql.includes(col);
  }
  detail.missingColumnMigrations = missingMaps;
  detail.migrationName = migName;
  detail.migrationsCount = listMigrations().length;

  const failed = Object.entries(checks)
    .filter(([, v]) => !v)
    .map(([k]) => k);

  if (missingMaps.length === 0) {
    notes.push('All AppConfig mapped columns appear in migrations.');
  } else {
    notes.push(
      `Missing from migrations: ${missingMaps.join(', ')} — prod SELECT can 500.`,
    );
  }
  notes.push(
    'After deploy: npx prisma migrate deploy && pm2 reload ff-ops-api, then GET /api/v1/app/config must be 200.',
  );

  const out = {
    ok: failed.length === 0,
    failed,
    counts: {
      total: Object.keys(checks).length,
      passed: Object.keys(checks).length - failed.length,
      failed: failed.length,
    },
    checks,
    detail,
    notes,
  };
  console.log(JSON.stringify(out, null, 2));
  if (!out.ok) {
    console.error('APP_CONFIG_PROMAX_MIGRATION_FAIL');
    process.exit(1);
  }
  console.log('APP_CONFIG_PROMAX_MIGRATION_OK');
}

main();
