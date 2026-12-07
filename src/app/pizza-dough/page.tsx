import { redirect } from "next/navigation";
import { getAuthStatusAction } from "@/actions/auth";
import { store } from "@/lib/store";
import { PizzaDoughView } from "@/components/pizza/pizza-dough-view";

export const dynamic = "force-dynamic";

export default async function PizzaDoughPage() {
  const { initialized, user } = await getAuthStatusAction();
  if (!initialized) redirect("/setup");
  if (!user) redirect("/login");

  const settings = await store.getHouseholdSettings();

  return <PizzaDoughView initialCustomPresets={settings.pizzaPresets || []} />;
}
