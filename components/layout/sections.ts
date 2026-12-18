import {
    HiBookOpen,
    HiCode,
    HiCollection,
    HiCube,
    HiUser,
} from "react-icons/hi";

export const sections = {
    projects: { icon: HiCube, accent: "primary" },
    components: { icon: HiCollection, accent: "rose" },
    blog: { icon: HiBookOpen, accent: "violet" },
    practice: { icon: HiCode, accent: "secondary" },
    about: { icon: HiUser, accent: "tertiary" },
} as const;

export type SiteSection = keyof typeof sections;
