import re
r=lambda f:open(f,encoding='utf-8').read()
h=r('index.html')
h=re.sub(r'<link rel=stylesheet href=mobile.css[^>]*>',lambda m:'<style>'+r('mobile.css')+'</style>',h)
h=re.sub(r'<script src=([\w.]+)[^>]*></script>',lambda m:'<script>'+r(m[1])+'</script>',h)
open('olives-world.html','w',encoding='utf-8').write(h)
