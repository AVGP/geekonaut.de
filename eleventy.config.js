const fs = require("node:fs");
const path = require("node:path");
const syntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");
const pluginRss = require("@11ty/eleventy-plugin-rss");
const { deterministicTid } = require("./scripts/tid.js");
const { MANIFEST_PATH, syncStandardSite } = require("./scripts/sync-standard-site.js");
const siteData = require("./src/_data/site.json");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
		if(data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
	});  
  eleventyConfig.addPreprocessor("future", "*", ({ date }) => {
    if(date && new Date(date) > new Date() && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/assets/images/favicon.ico": "favicon.ico" });
	eleventyConfig.addPlugin(syntaxHighlight);

  // Date formatting filter (YYYY-MM-DD for 8-bit terminal clarity)
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    if (!dateObj) return "1989-01-01";
    const d = new Date(dateObj);
    return d.toISOString().split("T")[0];
  });

  eleventyConfig.addFilter("isoDate", (dateObj) => {
    if (!dateObj) return new Date().toISOString();
    return new Date(dateObj).toISOString();
  });

  // Deterministic ATProto TID (for standard.site rkeys)
  eleventyConfig.addFilter("deterministicTid", (dateObj, seed) => {
    return deterministicTid(dateObj, seed);
  });

  // Reading time & byte size filters for 8-bit HUD metadata
  eleventyConfig.addFilter("readingTime", (content) => {
    if (!content) return "1 min read";
    const text = String(content).replace(/<[^>]*>/g, "");
    const words = text.trim().split(/\s+/).length;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
  });

  eleventyConfig.addFilter("byteSize", (content) => {
    if (!content) return "512 B";
    const bytes = Buffer.byteLength(String(content), "utf8");
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  });

  eleventyConfig.addFilter("rawBytes", (content) => {
    if (!content) return 512;
    return Buffer.byteLength(String(content), "utf8");
  });

  // Convert HTML content into clean terminal-friendly plain text / markdown-like output
  eleventyConfig.addFilter("terminalText", (html) => {
    if (!html) return "";
    let text = String(html);
    // Format headings
    text = text.replace(/<h1[^>]*>(.*?)<\/h1>/gis, "\n# $1\n========================================\n");
    text = text.replace(/<h2[^>]*>(.*?)<\/h2>/gis, "\n## $1\n----------------------------------------\n");
    text = text.replace(/<h3[^>]*>(.*?)<\/h3>/gis, "\n### $1\n");
    // Format code blocks
    text = text.replace(/<pre[^>]*><code[^>]*>(.*?)<\/code><\/pre>/gis, "\n----------------------------------------\n$1\n----------------------------------------\n");
    // Format list items
    text = text.replace(/<li[^>]*>(.*?)<\/li>/gis, "  * $1\n");
    // Format paragraphs and line breaks
    text = text.replace(/<\/p>/gi, "\n\n");
    text = text.replace(/<br\s*\/?>/gi, "\n");
    // Format links as text [url]
    text = text.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gis, "$2 ($1)");
    // Strip remaining tags
    text = text.replace(/<[^>]+>/g, "");
    // Decode basic HTML entities
    text = text
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&mdash;/g, "--")
      .replace(/&ndash;/g, "-")
      .replace(/&rarr;/g, "->")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return text;
  });

  eleventyConfig.addFilter("limit", (arr, count) => {
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, count);
  });

  eleventyConfig.addFilter("excludeTag", (tags, excluded) => {
    if (!Array.isArray(tags)) return [];
    return tags.filter((t) => t !== excluded && t !== "blog" && t !== "stuff");
  });

  // Extract the first usable <img src="..."> from rendered HTML for OpenGraph previews
  eleventyConfig.addFilter("firstImage", (html) => {
    if (!html) return null;
    const imgTagRegex = /<img\b[^>]*>/gi;
    let match;
    while ((match = imgTagRegex.exec(String(html))) !== null) {
      const tag = match[0];
      if (/\bdata-og-ignore\b/i.test(tag)) continue;
      const srcMatch = tag.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
      const src = srcMatch && (srcMatch[1] || srcMatch[2] || srcMatch[3]);
      if (!src || /^data:/i.test(src.trim())) continue;
      return src.trim();
    }
    return null;
  });

  // Resolve a path or URL to an absolute URL using site.url
  eleventyConfig.addFilter("toAbsoluteUrl", (urlPath, baseUrl, pageUrl = "/") => {
    if (!urlPath) return "";
    const trimmed = String(urlPath).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const cleanBase = String(baseUrl || "https://geekonaut.de").replace(/\/+$/, "");
    if (trimmed.startsWith("/")) {
      return `${cleanBase}${trimmed}`;
    }
    if (trimmed.startsWith("assets/")) {
      return `${cleanBase}/${trimmed}`;
    }
    try {
      const pageBase = new URL(pageUrl || "/", `${cleanBase}/`).href;
      return new URL(trimmed, pageBase).href;
    } catch {
      return `${cleanBase}/${trimmed.replace(/^\/+/, "")}`;
    }
  });

  // Collections
  let latestBlogItems = [];
  eleventyConfig.addCollection("blog", (collectionApi) => {
    latestBlogItems = collectionApi
      .getFilteredByGlob("src/blog/**/*.md")
      .sort((a, b) => b.date - a.date);
    return latestBlogItems;
  });

  eleventyConfig.addCollection("stuff", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/stuff/*.md")
      .sort((a, b) => (a.data.order || 99) - (b.data.order || 99));
  });

  eleventyConfig.addPlugin(pluginRss);

  // Write standard.site build manifest and optionally sync to ATProto PDS
  const stripHtmlToText = (html) => {
    if (!html) return "";
    return String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, "\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&mdash;/g, "—")
      .replace(/&ndash;/g, "–")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  eleventyConfig.on("eleventy.after", async ({ runMode }) => {
    const posts = latestBlogItems.map((item) => {
      const tags = Array.isArray(item.data.tags)
        ? item.data.tags.filter((t) => t !== "blog" && t !== "stuff")
        : [];
      const publishedAt = item.date
        ? new Date(item.date).toISOString()
        : new Date().toISOString();
      const rkey = item.data.standard_rkey || deterministicTid(publishedAt, item.url);

      let textContent = "";
      try {
        textContent = stripHtmlToText(item.templateContent);
      } catch {
        textContent = "";
      }

      return {
        rkey,
        path: item.url,
        title: item.data.title || "",
        description: item.data.summary || item.data.description || "",
        publishedAt,
        draft: Boolean(item.data.draft),
        tags,
        textContent
      };
    });

    fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
    fs.writeFileSync(
      MANIFEST_PATH,
      JSON.stringify({ generatedAt: new Date().toISOString(), site: siteData, posts }, null, 2)
    );

    if (runMode === "build" && process.env.STANDARD_SITE_SYNC === "1") {
      await syncStandardSite({
        site: siteData,
        posts,
        dryRun: process.env.STANDARD_SITE_DRY_RUN === "1",
        force: process.env.STANDARD_SITE_FORCE === "1"
      });
    }
  });

  // polling because...ugh
  eleventyConfig.setChokidarConfig({
		usePolling: true,
		interval: 500,
	});

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
};
