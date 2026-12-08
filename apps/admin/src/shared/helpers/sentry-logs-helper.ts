/**
 * Timestamped, consistent console log for Nexus AI.
 * @param level - INFO, WARN, ERROR, DEBUG, ENV…
 */
function logNexus(level: string, message: string): void {
  console.log(`Nexus AI [${level}] ${new Date().toISOString()} ${message}`);
}

export default logNexus;
