@available(*, deprecated) func old() {}
@diagnose(DeprecatedDeclaration, as: ignored) func f() { old() }
f(); print("ok")
