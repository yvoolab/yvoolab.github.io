import type { Metadata } from "next";
import { ServicePage } from "../_ui/ServicePage";
import { zicha } from "../_data/services";
import { DISCLAIMER } from "../_data/copy";

export const metadata: Metadata = {
  title: "店里该拿没拿的补助、多交了的税——查过没有？",
  description: `${zicha.subtitle} 中文报告。`.slice(0, 110),
  openGraph: {
    title: "店里该拿没拿的补助、多交了的税——查过没有？",
    description: `${zicha.subtitle} 中文报告。`.slice(0, 110),
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/zicha/" },
};

export default function ZichaPage() {
  return (
    <ServicePage
      service={zicha}
      footerNote={{ text: "更多商户服务看这里", href: "/shanghu" }}
      ctaOverride={{
        label: "发「自查」两个字，先免费告诉你值不值得查",
        sub: "一分钟几个问题，不值得查也照实说。",
      }}
      disclaimer={DISCLAIMER}
    />
  );
}
