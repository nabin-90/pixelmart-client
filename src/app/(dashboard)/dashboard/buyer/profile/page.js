import ProfileView from "@/app/components/profile/ProfileView";

export const metadata = {
  title: "Profile",
};

export default function BuyerProfilePage() {
  return (
    <ProfileView
      title="Your Profile"
      description="Update how your buyer account appears and how PixelMart can reach you."
    />
  );
}
