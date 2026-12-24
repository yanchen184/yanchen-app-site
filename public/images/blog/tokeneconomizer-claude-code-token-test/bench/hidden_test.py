import pytest
from textkit import camel_to_snake as f
C={"parseHTTPResponse":"parse_http_response","camelCase":"camel_case","getURL":"get_url","XMLHttpRequest":"xml_http_request","userID":"user_id","":"","simple":"simple","A":"a","already_snake":"already_snake","HTMLParser":"html_parser","getX":"get_x"}
@pytest.mark.parametrize("a,b",C.items())
def test_c(a,b): assert f(a)==b
