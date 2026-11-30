import unittest

from receipt_review import discount, log_fields, payable_per_order


class ReceiptReviewTests(unittest.TestCase):
    def test_coupon_applies_once_to_two_items(self):
        self.assertEqual(payable_per_order([100, 200], 10), 290)

    def test_log_contains_only_fields_needed_to_match_the_payment(self):
        receipt = {"receipt_id": "demo-42", "total": 290, "phone": "TEST-CONTACT"}
        self.assertEqual(log_fields(receipt), {"receipt_id": "demo-42", "total": 290})

    def test_discount_at_threshold(self):
        self.assertEqual(discount(10000), 1000)

if __name__ == "__main__":
    unittest.main()
