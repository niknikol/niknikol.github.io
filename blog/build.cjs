// Build only reviewed public content; never store drafts in this repository.
const fs=require('node:fs');
const path=require('node:path');
const build=function build(posts,fonts,nav){
  const site="https://niknikol.github.io", blog=site+"/blog.html", title="Analytic Continuations", desc="Mathematics and other things worth thinking about.";
  const cats=["Mathematics","Research Notes","History","Academia","Quantitative Finance","Miscellanea"], levels=["General audience","Mathematical audience","Specialist audience"];
  const e=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const date=x=>new Date(x+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  const url=p=>"blog/"+p.slug+"/index.html";
  const slugs=new Set();
  for(const p of posts){
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)||slugs.has(p.slug)||!p.title||!p.summary||!p.html||!Array.isArray(p.categories)||!p.categories.length||p.categories.some(c=>!cats.includes(c))||!levels.includes(p.audience)||!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!Number.isFinite(Date.parse(p.date))||new Date(p.date).toISOString().slice(0,10)!==p.date||p.date>new Date().toISOString().slice(0,10)||p.status!=="published"||p.approved!==true||!Array.isArray(p.sources)||((p.categories.includes("Mathematics")||p.categories.includes("Research Notes"))&&!p.sources.length))throw Error("Invalid or unapproved entry: "+p.slug);
    for(const s of p.sources)if(!s.title||!/^https?:\/\/\S+$/.test(s.url))throw Error("Invalid source: "+p.slug);
    slugs.add(p.slug);
  }
  posts=[...posts].sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug));
  const minutes=p=>Math.max(1,Math.ceil(p.html.replace(/<[^>]*>/g," ").trim().split(/\s+/).length/220));
  const meta=p=>`<div class="blog-meta"><time datetime="${p.date}">${date(p.date)}</time> · ${e(p.audience)} · ${minutes(p)} min read</div><p class="blog-tags">${p.categories.map(e).join(" · ")}${p.series?" · "+e(p.series):""}</p>`;
  const footer=`<footer class="d-footer"><div class="d-container"><span>© Nikita Nikolaev</span><span><a href="/blog/rss.xml">RSS</a> · <a href="/blog/atom.xml">Atom</a></span></div></footer>`;
  const math=String.raw`<script>window.MathJax={tex:{inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]'],['$$','$$']],tags:'ams',packages:{'[+]':['ams']}},svg:{fontCache:'global'}};</script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js"></script>`;
  function page(heading,description,canonical,hero,body,article=false){
    return `<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${e(heading)} — Nikita Nikolaev</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${canonical}"><link rel="alternate" type="application/rss+xml" title="${title}" href="/blog/rss.xml"><link rel="alternate" type="application/atom+xml" title="${title}" href="/blog/atom.xml">${fonts.replace('href="style.css"','href="/style.css"')}<link rel="stylesheet" href="/blog/blog.css">${article?math:'<script defer src="/blog/filter.js"></script>'}</head><body><main class="concept hybrid"><div class="d-top"><div class="d-container">${nav.replace(/href="([a-z]+\.html)"/g,'href="/$1"')}<section class="d-page-hero blog-hero">${hero}</section></div></div>${body}${footer}</main></body></html>\n`;
  }
  // Keep a small archive editorial, not form-like. Offer text filters only when useful.
  const filterRow=(key,label,values,all)=>values.length>1?`<div class="blog-filter-row" role="group" aria-label="${label}"><span class="blog-filter-label">${label}</span><div>${["",...values].map(v=>`<button type="button" data-filter="${key}" data-value="${e(v)}" aria-pressed="${v===""}">${e(v||all)}</button>`).join("")}</div></div>`:"";
  const filters=posts.length>=5?filterRow("category","Topics",cats.filter(c=>posts.some(p=>p.categories.includes(c))),"All topics")+filterRow("audience","Reading level",levels.filter(a=>posts.some(p=>p.audience===a)),"All levels"):"";
  const cards=posts.map(p=>`<article class="blog-card" data-category="${e(p.categories.join("|"))}" data-audience="${e(p.audience)}">${meta(p)}<h3><a href="/${url(p)}">${e(p.title)}</a></h3><p>${e(p.summary)}</p></article>`).join("\n");
  const out={"blog.html":page(title,desc,blog,`<p class="d-overline">BLOG / NIKITA NIKOLAEV</p><h1>${title}<span class="d-period">.</span></h1><p class="blog-subtitle">${desc}</p>`,`<div class="d-container blog-layout"><section aria-labelledby="blog-posts"><h2 class="d-section-label d-title-label" id="blog-posts"><span class="d-title-index">01 |</span><span class="d-title-name">Articles</span></h2>${posts.length?`${filters?`<div class="blog-filters" hidden>${filters}</div><p id="blog-empty" hidden role="status">No articles match these filters.</p>`:""}${cards}`:'<p class="blog-intro">The first articles will appear here.</p>'}</section><aside class="blog-sidebar"><div class="d-aside-panel"><span class="d-panel-label">ABOUT THE BLOG</span><h3>Notes &amp; digressions</h3><p>A personal collection of mathematical exposition, research perspectives, history, and other intellectual interests. Articles range from accessible introductions to specialist discussions of published mathematics.</p><p class="blog-feed"><a href="/blog/rss.xml">RSS feed</a> · <a href="/blog/atom.xml">Atom feed</a></p></div></aside></div>`)};
  for(const p of posts){
    const related=posts.filter(q=>q.slug!==p.slug&&(p.series&&q.series===p.series||q.categories.some(c=>p.categories.includes(c)))).sort((a,b)=>Number(Boolean(p.series&&b.series===p.series))-Number(Boolean(p.series&&a.series===p.series))).slice(0,5);
    out[url(p)]=page(p.title,p.summary,site+"/"+url(p),`<p class="d-overline"><a href="/blog.html">${title.toUpperCase()}</a> / ARTICLE</p><h1>${e(p.title)}</h1>${meta(p)}<p class="blog-subtitle">${e(p.summary)}</p>`,`<div class="d-container blog-article-wrap"><article class="blog-prose">${p.html}${p.sources.length?`<section aria-label="References"><h2>References</h2><ol>${p.sources.map(s=>`<li><a href="${e(s.url)}">${e(s.title)}</a></li>`).join("")}</ol></section>`:""}${related.length?`<section><h2>Related articles</h2><ul>${related.map(q=>`<li><a href="/${url(q)}">${e(q.title)}</a> — ${e(q.audience)}</li>`).join("")}</ul></section>`:""}<p><a href="/blog.html">← All articles</a></p></article></div>`,true);
  }
  const updated=posts.length?posts[0].date:"2026-12-20";
  out["blog/rss.xml"]=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${title}</title><link>${blog}</link><description>${desc}</description><language>en-gb</language><atom:link href="${site}/blog/rss.xml" rel="self" type="application/rss+xml"/><lastBuildDate>${new Date(updated+"T00:00:00Z").toUTCString()}</lastBuildDate>${posts.map(p=>`<item><title>${e(p.title)}</title><link>${site}/${url(p)}</link><guid isPermaLink="true">${site}/${url(p)}</guid><description>${e(p.summary)}</description><pubDate>${new Date(p.date+"T00:00:00Z").toUTCString()}</pubDate>${p.categories.map(c=>`<category>${e(c)}</category>`).join("")}</item>`).join("")}</channel></rss>\n`;
  out["blog/atom.xml"]=`<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"><title>${title}</title><subtitle>${desc}</subtitle><id>${blog}</id><link href="${blog}"/><link href="${site}/blog/atom.xml" rel="self"/><updated>${updated}T00:00:00Z</updated><author><name>Nikita Nikolaev</name></author>${posts.map(p=>`<entry><title>${e(p.title)}</title><id>${site}/${url(p)}</id><link href="${site}/${url(p)}"/><updated>${p.date}T00:00:00Z</updated><summary>${e(p.summary)}</summary>${p.categories.map(c=>`<category term="${e(c)}"/>`).join("")}</entry>`).join("")}</feed>\n`;
  return out;
};
const root=path.resolve(__dirname,'..');
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
const fonts=home.match(/<link rel="preconnect"[\s\S]*?<link rel="stylesheet" href="style.css">/)[0];
const nav=home.match(/<header class="d-header">[\s\S]*?<\/header>/)[0].replace(' aria-current="page"','').replace('href="blog.html"','href="blog.html" aria-current="page"');
const posts=JSON.parse(fs.readFileSync(path.join(__dirname,'published.json'),'utf8'));
const output=build(posts,fonts,nav);
for(const [file,content] of Object.entries(output)){const dest=path.join(root,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,content)}
// Remove obsolete generated article pages (never remove image assets).
for(const entry of fs.readdirSync(__dirname,{withFileTypes:true})){if(entry.isDirectory()&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)){const relative='blog/'+entry.name+'/index.html';if(!Object.hasOwn(output,relative)&&fs.existsSync(path.join(root,relative)))fs.unlinkSync(path.join(root,relative))}}
