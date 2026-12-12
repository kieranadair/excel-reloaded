import json
import unittest
import xml.etree.ElementTree as ET

from characters import inspect_character
from character_art import power, validation


class CharacterAuthoringTests(unittest.TestCase):
    def test_counterflip_effect_finishes_before_the_rest_period(self):
        move = next(move for move in power.ABILITIES['nia'] if move['kind'] == 'counterflip')
        svg = power.effects('nia', move, .999, power.sample(move, .999))
        root = ET.fromstring('<g>' + svg + '</g>')

        def visible_opacity(node, inherited=1):
            alpha = inherited * float(node.get('opacity', 1))
            if not len(node):
                return alpha if node.tag in {'path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'text'} else 0
            return max(visible_opacity(child, alpha) for child in node)

        self.assertLessEqual(visible_opacity(root), .01)

    def test_worn_helmet_and_wrist_effects_keep_their_approved_attachments(self):
        validation.check_attachments()

    def test_inspection_is_compact_and_omits_sampled_frames(self):
        summary = inspect_character('0-08')
        self.assertEqual(len(summary['characters']['0-08']['signatures']), 6)
        self.assertNotIn('frames', json.dumps(summary))
        self.assertLess(len(json.dumps(summary)), 1500)


if __name__ == '__main__':
    unittest.main()
