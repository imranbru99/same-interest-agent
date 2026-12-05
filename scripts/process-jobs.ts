import { prisma } from "../src/lib/db";
import { drainDueJobs } from "../src/lib/jobs";

async function main() {
  const summary = await drainDueJobs();
  console.log(`Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`);
  if (summary.failed > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
