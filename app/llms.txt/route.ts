import { site } from "@/content/site";

export const dynamic = "force-static";

export function GET() {
  const body = `# ${site.name}

> Campaign website for ${site.candidate}, candidate for Mayor of ${site.city}, ${site.state}. Values: ${site.valuesLine}.

## Brand kit (source of truth for colors, type, logos, copy and links)

- [Brand kit README](/brand/README.md): rules for logos, color, type and copy
- [brand.json](/brand/brand.json): machine-readable colors, type, donor circles, links and disclaimer
- [Brand kit page](/brand): every asset with downloads
- [Full kit (.zip)](/brand/ross-widenor-brand-kit.zip)

## Pages

- [About](/about)
- [Values](/values)
- [Donate](/donate): ${site.donateUrl}
- [Get Involved](/get-involved)
- [Newsletter](/news): ${site.newsletter.url}

## Contact

- Email: ${site.email}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
