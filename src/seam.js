// An air that goes round without a gap: what a file ends in — it may well fade away, or stop a moment short — is cut
// off, and its last seconds are laid over its first ones, so that the end of it runs into the beginning.
//   seamless(samples, rate, over = 2) → Float32Array, shorter by what was cut and by the seconds laid over
export function seamless(samples, rate, over = 2) {
    const step = Math.max(1, Math.round(rate * 0.1)), n = Math.floor(samples.length / step), power = [];
    for (let i = 0; i < n; i++) { let e = 0; for (let k = i * step; k < (i + 1) * step; k++) e += samples[k] * samples[k]; power.push(e / step); }
    const usual = [...power].sort((a, b) => a - b)[Math.floor(n / 2)] ?? 0;
    let end = n; while (end > n * 0.7 && power[end - 1] < usual * 0.05) end--;   // (13 dB under the usual: a fade)
    end = end < n ? Math.max(1, end - 3) * step : samples.length;
    const lap = Math.min(Math.round(over * rate), Math.floor(end / 3)), out = samples.slice(0, end - lap);
    for (let i = 0; i < lap; i++) { const u = (i + 0.5) / lap * Math.PI / 2; out[i] = samples[i] * Math.sin(u) + samples[end - lap + i] * Math.cos(u); }
    return out;
}
