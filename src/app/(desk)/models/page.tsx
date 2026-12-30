"use client";

import { Modality } from "@/components/bits";
import { Icon } from "@/components/icon";
import { useResource } from "@/lib/resources";
import type { ModelRates } from "@/lib/types";

const number = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const rateFormat = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

function providerCost(model: ModelRates["models"][number]) {
  const { comfy_per_thousand: rates, comfy_tokens_per_second: perSecond, seconds, estimate } = model.pricing ?? {};
  if (!rates || !seconds || !perSecond) return estimate;
  return (
    <div className="provider-cost">
      <small>Оценка за {seconds} с · текст или фото</small>
      {Object.entries(rates).map(([quality, rate]) => {
        const tokens = perSecond[quality] * seconds;
        return (
          <p key={quality}>
            {quality}p · {number.format(tokens)} токенов · ≈ {number.format(tokens * rate / 1000)} кр.
            <small>{rateFormat.format(rate)} кредита за 1 000 токенов</small>
          </p>
        );
      })}
    </div>
  );
}

function tariff(model: ModelRates["models"][number]) {
  const { pricing, token_cost } = model;
  if (pricing?.quality && pricing.seconds) {
    return Object.entries(pricing.quality).map(([quality, rate]) => (
      <p key={quality}>{quality}p · {rate} за {pricing.seconds} с</p>
    ));
  }
  if (pricing?.resolution) {
    return <>
      <p>1K · {token_cost}</p>
      {Object.entries(pricing.resolution).map(([size, extra]) => (
        <p key={size}>{size === "1536" ? "1,5K" : "2K"} · {token_cost + extra}</p>
      ))}
    </>;
  }
  return <p>{token_cost} за ответ</p>;
}

export default function ModelsPage() {
  const { data, busy, error, refresh } = useResource<ModelRates>("/models");

  return <>
    <header className="page-head">
      <h1>Модели и цены</h1>
      <button className="button quiet" disabled={busy} onClick={refresh}>
        <Icon name="refresh" size={17} />{busy ? "Обновляем…" : "Обновить"}
      </button>
    </header>
    {error && <p className="note">{error}</p>}
    {data && <>
      <section className="model-balance">
        <span className="stat-icon"><Icon name="coins" size={22} /></span>
        <div>
          <span className="muted">Баланс Comfy Cloud</span>
          <strong>{data.balance ? `≈ ${number.format(data.balance.credits)} кредитов` : "Баланс недоступен"}</strong>
        </div>
        {data.balance && <span className="muted">${number.format(data.balance.usd)} · 1 USD = 211 кредитов Comfy</span>}
      </section>
      <div className="table-wrap">
        <table className="models">
          <thead>
            <tr>
              <th>Модель</th>
              <th>Тип</th>
              <th>Провайдер</th>
              <th>Расход провайдера</th>
              <th>Кредиты Safaryx</th>
            </tr>
          </thead>
          <tbody>
            {data.models.map((model) => (
              <tr className="plain" key={model.slug}>
                <td><b>{model.name}</b></td>
                <td><Modality type={model.modality} /></td>
                <td>{model.provider === "comfy" ? "ComfyUI" : "OpenAI API"}</td>
                <td>{providerCost(model)}</td>
                <td className="model-rate">{tariff(model)}</td>
              </tr>
            ))}
            {!data.models.length && <tr><td className="empty" colSpan={5}>Нет активных моделей</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="model-foot">Seedance рассчитывает токены по размеру кадра, частоте 24 кадра/с и длительности. Comfy списывает кредиты по фактическому расходу. В Safaryx цена зависит от качества и длительности, звук и фото входят в тариф.</p>
      <p className="model-foot">Оценка Comfy учитывает партнёрские узлы. Время работы GPU может оплачиваться отдельно. <a href="https://docs.comfy.org/tutorials/partner-nodes/pricing" target="_blank" rel="noreferrer">Тарифы Comfy</a> · <a href="https://developers.openai.com/api/docs/guides/image-generation" target="_blank" rel="noreferrer">Токены GPT Image</a></p>
    </>}
  </>;
}
