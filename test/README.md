# testes

## rodar

você pode rodar testes diretamente da linha de comando:

```
mocha
```

alternativamente, você pode rodá-los a partir de qualquer navegador. simplesmente abra a url fornecida pelo seguinte comando:

```
mocha --browser
```

## debug

utilize o nyx para debugar seus testes. troque para a viewlet debug, selecione o debug alvo `mocha` e clique em `play`.

## cobertura

você também pode obter um relatório de cobertura. o comando a seguir criará uma pasta `coverage` no root do projeto:

```
mocha --coverage
```