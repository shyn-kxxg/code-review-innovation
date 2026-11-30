"""가상 영수증 PR. 이 폴더에서 python3 receipt_review.py로 실행한다."""


def payable_per_item(prices, coupon):
    return sum(price - coupon for price in prices)


def payable_per_order(prices, coupon):
    return sum(prices) - coupon


def discount(total):
    return 1000 if total >= 10000 else 0


def discount_mutant(total):
    return 1000 if total > 10000 else 0


def log_fields(receipt):
    return {"receipt_id": receipt["receipt_id"], "total": receipt["total"]}


if __name__ == "__main__":
    prices = [100, 200]
    print("상품별 쿠폰 적용:", payable_per_item(prices, 30))
    print("주문별 쿠폰 적용:", payable_per_order(prices, 30))
    receipt = {"receipt_id": "demo-42", "total": 290, "phone": "TEST-CONTACT"}
    print("원본 로그 필드:", sorted(receipt))
    print("수정한 로그 필드:", sorted(log_fields(receipt)))
    for amount in (9999, 10000, 10001):
        print(f"{amount}원: 원본 {discount(amount)}, 변이 {discount_mutant(amount)}")
