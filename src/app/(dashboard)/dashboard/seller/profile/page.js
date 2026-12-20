import ProfileView from "@/app/components/profile/ProfileView";

export const metadata = {
  title: "Profile",
};

export default function SellerProfilePage() {
  return (
    <ProfileView
      title="Your Profile"
      description="Your display name appears as the creator on your approved listings — keep it current here."
    />
  );
}
