import { notFound } from "next/navigation";

import { SettingsView } from "@/components/dashboard/settings/SettingsView";
import {
  SETTINGS_SECTIONS,
  type SettingsSection,
} from "@/components/dashboard/settings/settingsNav";

export default async function SettingsSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const valid = SETTINGS_SECTIONS.some((item) => item.id === section);
  if (!valid) notFound();
  return <SettingsView section={section as SettingsSection} />;
}
