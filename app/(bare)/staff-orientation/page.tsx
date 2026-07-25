import AboutUsPage from "./AboutUsPage";
import { FloatingBackButton } from "@/components/floating-back-button";

export const metadata = {
 title: "Staff Orientation",
};

export default function Page() {
 return (
   <>
     <FloatingBackButton />
     <AboutUsPage />
   </>
 );
}