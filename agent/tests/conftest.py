"""Tests don't depend on agent/.env and never touch Neon: without a database URL,
history.save() does nothing."""

import pytest

from mini_youssef import config


@pytest.fixture(autouse=True)
def no_real_settings(monkeypatch):
    monkeypatch.setattr(config, "NEON_URL", "")
    monkeypatch.setattr(config, "AGENT_TOKEN", "")
