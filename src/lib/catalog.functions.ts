import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { exploreSearchSchema } from "./catalog";
import {
  fetchBusiness,
  fetchHomeListings,
  fetchProduct,
  fetchService,
  searchListings,
} from "./catalog.server";

const slugInput = z.object({ slug: z.string().min(1).max(200) });

export const getHomeListings = createServerFn({ method: "GET" }).handler(() => fetchHomeListings());

export const getExploreResults = createServerFn({ method: "GET" })
  .validator(exploreSearchSchema)
  .handler(({ data }) => searchListings(data));

export const getBusiness = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(({ data }) => fetchBusiness(data.slug));

export const getProduct = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(({ data }) => fetchProduct(data.slug));

export const getService = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(({ data }) => fetchService(data.slug));
