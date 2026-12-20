import ProfileView from "@/app/components/profile/ProfileView";

export const metadata = {
  title: "Profile",
};

export default function AdminProfilePage() {
  return (
    <ProfileView
      title="Your Profile"
      description="Update the details on your administrator account."
    />
  );
}
