import type { Metadata } from "next";
import { AboutResume } from "@/components/AboutResume";

export const metadata: Metadata = {
  title: "About Yesun — Experience & Education",
  description:
    "Meet Yesun, a Mongolian Computer Science Engineering student at the University of Debrecen. Education, EduSpark experience, the Unshih Tsag reading app, and technical skills.",
};

export default function AboutPage() {
  return <main><AboutResume /></main>;
}
