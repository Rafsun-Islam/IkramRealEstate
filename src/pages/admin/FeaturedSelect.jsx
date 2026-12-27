import Dropdown from "../../components/Dropdown";
export default function FeaturedSelect({
  position,
  value,
  projects,
  selected,
  onChange,
}) {
  const label = "Position " + position;
  const id = "featured-" + position;
  return (
    <div className="featured-field">
      <label htmlFor={id}>{label}</label>
      <Dropdown
        id={id}
        label={label}
        value={value}
        unavailable={!projects}
        fallback={projects ? "Removed — choose another" : "Loading…"}
        options={[
          { id: "", title: "Automatic" },
          ...(projects ?? []).map((p) => ({
            id: p.id,
            title: p.title,
            disabled: p.id !== value && selected.includes(p.id),
          })),
        ]}
        onChange={onChange}
      />
    </div>
  );
}
