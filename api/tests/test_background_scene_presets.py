"""Keep the admin preset allowlist in sync with the bundled scene catalog."""
import pytest
from pydantic import ValidationError
from app.branding_schemas import BackgroundDesign

PRESETS = ['none', 'pokemon', 'magic', 'anime', 'magic-arcane', 'magic-forest', 'magic-ember', 'pokemon-meadow', 'pokemon-ocean', 'pokemon-electric', 'holiday-halloween', 'holiday-christmas', 'holiday-winter', 'holiday-newyear', 'holiday-valentine', 'holiday-spring']

@pytest.mark.parametrize('preset', PRESETS)
def test_background_scene_roundtrip(preset):
    background = BackgroundDesign(preset=preset, opacity=.5)
    assert BackgroundDesign.model_validate(background.model_dump()).preset == preset

def test_unknown_background_is_rejected():
    with pytest.raises(ValidationError):
        BackgroundDesign(preset='https://untrusted.example/scene.svg')
