from split import split_bill


def discard(total, people):
    return [total // people] * people


def first(total, people):
    base, extra = divmod(total, people)
    return [base + extra] + [base] * (people - 1)


for version in (discard, first, split_bill):
    lost = uneven = 0
    print(version.__name__)
    for total in range(1002):
        shares = version(total, 3)
        lost += sum(shares) != total
        uneven += max(shares) - min(shares) > 1
        if total in (900, 1000, 1001):
            print(total, shares, sum(shares))
    print("Сумма не сходится:", lost)
    print("Разница больше рубля:", uneven)
