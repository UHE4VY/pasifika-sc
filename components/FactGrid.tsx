type Fact = {
  label: string;
  value: string;
};

export default function FactGrid({ facts }: { facts: readonly Fact[] }) {
  return (
    <div className="elite-facts">
      {facts.map((fact) => (
        <article key={fact.label} className="elite-facts__item">
          <p className="elite-facts__label">{fact.label}</p>
          <p className="elite-facts__value">{fact.value}</p>
        </article>
      ))}
    </div>
  );
}
