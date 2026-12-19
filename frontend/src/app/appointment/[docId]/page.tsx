import { redirect } from "next/navigation";

type AppointmentRedirectProps = {
  params: Promise<{ docId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AppointmentRedirectPage({
  params,
  searchParams,
}: AppointmentRedirectProps) {
  const { docId } = await params;
  const resolvedSearchParams = await searchParams;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (typeof value === "string") {
      query.append(key, value);
    } else if (Array.isArray(value)) {
      for (const item of value) {
        query.append(key, item);
      }
    }
  }

  const queryString = query.toString();
  const target = `/doctors/${encodeURIComponent(docId)}${
    queryString ? `?${queryString}` : ""
  }`;

  redirect(target);
}
