const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Connecting to database...');
    // Query list of tables in public schema
    const tables = await prisma.$queryRaw`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public' 
        AND tablename NOT LIKE '_prisma_migrations';
    `;
    
    console.log(`Found ${tables.length} tables to secure:`, tables.map(t => t.tablename));
    
    for (const row of tables) {
      const tableName = row.tablename;
      console.log(`Enabling RLS on table: "${tableName}"...`);
      // Since table names are dynamic, we use $executeRawUnsafe
      await prisma.$executeRawUnsafe(`ALTER TABLE "${tableName}" ENABLE ROW LEVEL SECURITY;`);
      console.log(`RLS enabled on table: "${tableName}".`);
    }
    
    console.log('All tables successfully secured with RLS!');
  } catch (error) {
    console.error('Error enabling RLS:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
