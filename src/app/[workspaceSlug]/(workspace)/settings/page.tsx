import { redirect } from "next/navigation";

type SettingsIndexPageProps = {
  params: Promise<{
    workspaceSlug: string;
  }>;
};

export default async function SettingsIndexPage({ params }: SettingsIndexPageProps) {
  const { workspaceSlug } = await params;
  redirect(`/${workspaceSlug}/settings/general`);
}
