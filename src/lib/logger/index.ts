import { Logger } from "./logger";

const logger = Logger.getInstance();

export default logger;
export { Logger };
export type { LoggerOptions, LoggerError } from "./logger.type.js";
