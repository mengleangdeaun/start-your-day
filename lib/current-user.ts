import { cache } from "react";

import { getCurrentUserAction } from "@/app/actions/auth-actions";

/** Who is signed in. The layout and the page ask for it, but the CRM is asked once per request. */
export const getCurrentUser = cache(getCurrentUserAction);
