import os

import environ

# get root
root = environ.Path(__file__) - 2

# get project root
ROOT_DIR = root()
BASE_DIR = ROOT_DIR
PROJECT_ROOT_DIR = ROOT_DIR

# ===============================
# env setup
# -------------------------------

# read the env
env = environ.Env()

# read the leadgen_env
leadgen_env = env.str("LEADGEN_ENV", "dev")

# env file for leadgen_env
leadgen_env_file_path = env.str(
    "LEADGENENV_FILE", os.path.join(PROJECT_ROOT_DIR, "conf", f"{leadgen_env}.conf")
)

# enrich env from env file for leadgen_env
environ.Env.read_env(leadgen_env_file_path)
