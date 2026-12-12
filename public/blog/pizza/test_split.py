import unittest
from split import split_bill


class BillTests(unittest.TestCase):
    def test_exact(self):
        self.assertEqual(split_bill(900, 3), [300, 300, 300])

    def test_remainder(self):
        self.assertEqual(split_bill(1000, 3), [334, 333, 333])

    def test_small(self):
        self.assertEqual(split_bill(2, 3), [1, 1, 0])

    def test_free(self):
        self.assertEqual(split_bill(0, 3), [0, 0, 0])

    def test_no_people(self):
        with self.assertRaises(ValueError):
            split_bill(1000, 0)
