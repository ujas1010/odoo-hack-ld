import { createRouter } from "../../lib/create-router.js";
import { getCityByIdHandler, listCitiesHandler } from "./city.controller.js";

const cityRouter = createRouter();

// Public reference endpoints
cityRouter.get("/", listCitiesHandler);
cityRouter.get("/:id", getCityByIdHandler);

export { cityRouter };
