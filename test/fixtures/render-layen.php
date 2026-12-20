<?php
require getenv('TWIG_AUTOLOAD');
$base = __DIR__.'/../../';
$config = json_decode(file_get_contents($base.'twilight.json'), true, 512, JSON_THROW_ON_ERROR);
$twig = new Twig\Environment(new Twig\Loader\FilesystemLoader($base.'src/views/components/home'));
foreach (['asset','cdn','money'] as $name) {
    $twig->addFilter(new Twig\TwigFilter($name, fn($value) => $value));
}
$twig->addFunction(new Twig\TwigFunction('trans',fn($value) => $value));
$twig->addFunction(new Twig\TwigFunction('link',fn($value) => '/'.$value));
$photo = 'data:image/svg+xml,'.rawurlencode('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420"><rect width="600" height="420" fill="#c5aca1"/></svg>');
$item = ['photo'=>$photo,'image'=>$photo,'title'=>'تجربة','name'=>'عناية','question'=>'السؤال','answer'=>'الإجابة','count'=>12,'x'=>35,'y'=>42,'url'=>'#product','popup'=>'info','id'=>23,'place'=>'الرياض','stars'=>5,'avatar'=>$photo,'logo'=>$photo,'text'=>'تجربة','cta'=>'تسوق','ends'=>'2099-01-01T00:00'];
foreach ($config['components'] as $i=>$block) {
    $name = substr($block['path'],5);
    $data = $item+['code'=>'info','copy'=>'وصف','before'=>$photo,'after'=>$photo,'background'=>$photo,'shine'=>true,'tab'=>in_array($name,['journal','selection'])?$name:''];
    foreach (['entries','slides','products','categories','brands','items','links','banners'] as $key) $data[$key]=[$item];
    echo $twig->render($name.'.twig',['component'=>$data,'position'=>$i,'componentId'=>$i,'language'=>['code'=>$argv[1]??'ar']]);
}
