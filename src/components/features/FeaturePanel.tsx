import Image from "next/image";
import type { TreeNode } from "../../data/treeNodes";
import { copy, href, type Language } from "../../i18n/site";
import { TrainingChart } from "./TrainingChart";

export function FeaturePanel({
  lang,
  node,
}: {
  lang: Language;
  node: TreeNode;
}) {
  const t = copy[lang];
  const d = node.text[lang];
  const ar = lang === "ar";

  return (
    <>
      <p className="scene-kicker">
        {d.title}
        {node.id === "business" ? ` · ${t.future}` : ""}
      </p>
      <h1 tabIndex={-1}>{d.headline}</h1>
      <p className="scene-description">{d.description}</p>
      <ol className="feature-steps">
        {d.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {node.image && (
        <div className="feature-preview">
          <figure className="screen-frame">
            <Image
              src={href(`assets/${node.image}`)}
              alt={t.screenshot}
              width={node.id === "progress" ? 660 : 690}
              height={node.id === "progress" ? 654 : 1501}
            />
            <figcaption>{t.screenshot}</figcaption>
          </figure>
          {node.id === "training" && (
            <div className="feature-illustration">
              <p>{t.demo}</p>
              <TrainingChart lang={lang} />
            </div>
          )}
        </div>
      )}
      {node.id === "ai" && (
        <figure className="chat-demo">
          <figcaption>{t.demo}</figcaption>
          <p>
            {ar
              ? "أكلت صحن رز مع دجاج. كيف أسجّله؟"
              : "I had chicken and rice. How should I log it?"}
          </p>
          <p>
            {ar
              ? "كم كانت كمية الرز والدجاج تقريبًا؟ أقدر أساعدك تقدّر الوجبة وتراجعها قبل ما تضيفها."
              : "Roughly how much rice and chicken did you have? I can help estimate the meal so you can review it before logging."}
          </p>
        </figure>
      )}
      <div className="scene-actions">
        {node.guide && (
          <a className="cta" href={href(`${lang}/features/#${node.guide}`)}>
            {t.more}
          </a>
        )}
        <a
          className={node.guide ? "quiet-link" : "cta"}
          href={href(`${lang}/download/`)}
        >
          {t.get}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </>
  );
}
