"""Scores the archived study frames with the study's own code.

Run with the study repository's interpreter so the numbers come from its numpy and its
src/ modules, not from a port:

   <study>/.venv/bin/python -B scripts/build-research-data.py <study>

Prints one JSON object to stdout. build-research-data.mjs calls this and checks the output
against the values documented in the study.
"""

import json
import os
import sys

SEEDS = [0, 1, 2]


def load_study(study_root):
   sys.path.insert(0, study_root)
   os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")

   from src.core.config import RunConfig
   from src.core.dose import map_dose
   from src.core.knobs import knobs_from_dose, lerp
   from src.measure import metrics

   return RunConfig, map_dose, knobs_from_dose, lerp, metrics


def schedule_rows(config, map_dose, knobs_from_dose, lerp):
   rows = []

   for frame_index, (minute, dose) in enumerate(map_dose(config.dose)):
      knobs = knobs_from_dose(dose, config.knobs)
      requested_denoise = lerp(config.knobs.ds_min, config.knobs.ds_max, dose)
      applied_denoise = min(0.92, max(0.05, requested_denoise))
      active_steps = min(round(config.denoise_steps * applied_denoise), config.denoise_steps)

      rows.append(
         {
            "frame": frame_index,
            "minute": minute,
            "dose": dose,
            "scene": knobs.scene_precision,
            "prior": knobs.prior_precision,
            "gain": knobs.gain,
            "depth": knobs.depth,
            "recurrence": knobs.recurrence,
            "denoise": applied_denoise,
            "steps": active_steps,
         }
      )

   return rows


def score_frames(metrics, frame_dir, frame_count):
   from PIL import Image

   reference = Image.open(os.path.join(frame_dir, "00.png")).convert("RGB")
   rows = []

   for frame_index in range(frame_count):
      frame = Image.open(os.path.join(frame_dir, f"{frame_index:02d}.png")).convert("RGB")
      closure = metrics.arc_closure(frame, reference)
      structure = metrics.form_constant_score(frame)

      rows.append(
         {
            "frame": frame_index,
            "rmse": closure["rmse"],
            "detail": closure["detail"],
            "bump": structure["bump"],
            "wavelength": structure["wavelength"],
            "mirror": structure["mirror_lr"],
            "rotation60": structure["rot60"],
         }
      )

   return rows


def score_lattice_probe(metrics, probe_dir):
   from PIL import Image

   rows = []

   for name in sorted(os.listdir(probe_dir)):
      stem, extension = os.path.splitext(name)

      if extension != ".png":
         continue

      image = Image.open(os.path.join(probe_dir, name))
      structure = metrics.form_constant_score(image)
      gray = metrics._gray01(image)

      rows.append(
         {
            "name": stem,
            "wavelength": structure["wavelength"],
            "bump": structure["bump"],
            "mirror": structure["mirror_lr"],
            "imageStd": float(gray.std()),
         }
      )

   return rows


def main():
   if len(sys.argv) < 2:
      raise SystemExit("usage: build-research-data.py <study repository>")

   study_root = os.path.abspath(sys.argv[1])
   RunConfig, map_dose, knobs_from_dose, lerp, metrics = load_study(study_root)
   seeds = {}

   for seed in SEEDS:
      seed_dir = os.path.join(study_root, "results", f"seed-{seed}")
      config = RunConfig.from_yaml(os.path.join(seed_dir, "config.yaml"))
      schedule = schedule_rows(config, map_dose, knobs_from_dose, lerp)

      seeds[str(seed)] = {
         "config": {
            "seed": config.seed,
            "caption": config.caption,
            "scenePath": config.scene_path,
            "geometryArm": config.geometry_arm,
            "scheduler": config.scheduler,
            "denoiseSteps": config.denoise_steps,
            "dose": vars(config.dose),
            "knobs": vars(config.knobs),
         },
         "schedule": schedule,
         "measures": score_frames(metrics, os.path.join(seed_dir, "frames"), len(schedule)),
      }

   lattice = score_lattice_probe(metrics, os.path.join(study_root, "results", "lattice-probe"))
   json.dump({"seeds": seeds, "latticeProbe": lattice}, sys.stdout)


if __name__ == "__main__":
   main()
