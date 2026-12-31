// Compatibility facade. Feature clients depend on transport, never on this facade.
import { admin } from "./api/admin";
import { auth } from "./api/auth";
import { catalogue } from "./api/catalogue";
import { engagement } from "./api/engagement";

export { apiBase, ApiError, localizedApiError } from "./api/http";
export { initialCatalogue } from "./api/catalogue";
export const apiServices = { ...catalogue, ...engagement, ...admin, ...auth };
