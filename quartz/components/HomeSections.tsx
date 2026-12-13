import { GlobalConfiguration } from "../cfg"
import { QuartzPluginData } from "../plugins/vfile"
import { FullSlug, isFolderPath, resolveRelative } from "../util/path"
import { getDate } from "./Date"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

function postDate(cfg: GlobalConfiguration, page: QuartzPluginData): string {
  // Preserve the authored calendar day even when Quartz overrides created or modified.
  const date = page.frontmatter?.date
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10)

  const fallback = page.dates?.created ?? getDate(cfg, page)
  return fallback?.toLocaleDateString("sv-SE") ?? ""
}

const HomeSections: QuartzComponent = ({ allFiles, cfg, fileData }: QuartzComponentProps) => {
  if (fileData.slug !== "index") return null

  const finance = allFiles.find((page) => page.slug === "금융/index")

  function postList(label: string, limit?: number) {
    const folder = `00-personal/${label}/`
    const posts = allFiles
      .filter(({ slug }) => slug?.startsWith(folder) && !isFolderPath(slug))
      .map((page) => ({ page, date: postDate(cfg, page) }))
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          (a.page.frontmatter?.title ?? "").localeCompare(
            b.page.frontmatter?.title ?? "",
            cfg.locale,
          ),
      )

    return (
      <section class="home-posts">
        <h2>{label}</h2>
        <ul>
          {posts.slice(0, limit).map(({ page, date }) => (
            <li key={page.slug}>
              <time datetime={date}>{date.replaceAll("-", ".")}</time>
              <div>
                <h3>
                  <a class="internal" href={resolveRelative(fileData.slug!, page.slug!)}>
                    {page.frontmatter?.title}
                  </a>
                </h3>
                {page.frontmatter?.description && <p>{page.frontmatter.description}</p>}
              </div>
            </li>
          ))}
        </ul>
        <a
          class="internal home-all"
          href={resolveRelative(fileData.slug!, `${folder}index` as FullSlug)}
        >
          {label} 전체 {posts.length}편
        </a>
      </section>
    )
  }

  return (
    <div class="home-sections">
      {postList("개발일지", 5)}
      {postList("블로그")}
      {finance && (
        <section class="home-finance">
          <h2>
            <a class="internal" href={resolveRelative(fileData.slug, finance.slug!)}>
              {finance.frontmatter?.title}
            </a>
          </h2>
          <p>{finance.text}</p>
        </section>
      )}
    </div>
  )
}

export default (() => HomeSections) satisfies QuartzComponentConstructor
