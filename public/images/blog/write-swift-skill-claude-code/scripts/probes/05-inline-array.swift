let a: InlineArray<3, Int> = [1, 2, 3]
print(a[1], MemoryLayout<InlineArray<3, Int>>.size)
