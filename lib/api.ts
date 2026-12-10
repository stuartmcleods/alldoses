export const cors = { "access-control-allow-origin": "*", "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" };
export const json = (data: unknown) => Response.json(data, { headers: cors });
