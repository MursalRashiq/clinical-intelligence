import { css } from "../../styles";

export const StatItem = ({ num, label }: { num: string; label: string }) => (
  <div>
    <div style={{ fontFamily: "Fraunces, serif", fontSize: 26, fontWeight: 700, color: css.text }}>{num}</div>
    <div style={{ fontSize: 12, color: css.sub, fontWeight: 500, marginTop: 1 }}>{label}</div>
  </div>
);
