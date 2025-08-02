import { Component, OnInit } from '@angular/core';
import { Liquid } from 'liquidjs'
import { html as beautifyHtml } from 'js-beautify';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'liquid-js-playground';

  engine = new Liquid();

  liquidTemplate = '<h1>LiquidJS Demo</h1>\n' +
    '<h2>Simple object access</h2>\n' +
    '<p>Name from Model: {{ Model.name }}</p>\n' +
    '<h2>Config paragraph</h2>\n' +
    '<p>{{ Configuration.Paragraph1 }}</p>\n' +
    '<h2>Translation with variable interpolation</h2>\n' +
    '<p>{{ Translations.TranslatePara | render }}</p>\n' +
    '<h2>Complex recursive interpolation:</h2>\n' +
    '<p>{{ Configuration.Paragraph2 | translate | render }}</p>\n' +
    '<hr />\n' +
    '<h2>Looping through ComplexList</h2> {% for item in ComplexList %} <div>\n' +
    '  <h3>Item {{ forloop.index }}:</h3>\n' +
    '  <p>\n' +
    '    <strong>Property1:</strong> {{ item.Property1 }}\n' +
    '  </p>\n' +
    '  <h4>Nested Property2</h4>\n' +
    '  <p>{{ item.Property2.Property1 }}</p>\n' +
    '  <h4>Property3 List</h4> {% for subItem in item.Property3 %} <div>\n' +
    '    <p>Property3[{{ forloop.parentloop.index0 }}][{{ forloop.index0 }}]: {{ subItem.Property2.Property1 }}</p>\n' +
    '  </div> {% endfor %}\n' +
    '</div> {% endfor %}\n' +
    '<hr />\n' +
    '<h2>Custom assign and arithmetic</h2> {% assign a = 5 %} {% assign b = 2 %} <p>a: {{ a }}, b: {{ b }}, a + b: {{ a | plus: b }}, a * b: {{ a | times: b }}</p>\n' +
    '<h2>Conditionals</h2> {% if Model.name == "Jack" %} <p>Hello, Jack. You\'re authorized.</p> {% else %} <p>Unknown user.</p> {% endif %}';

  model = JSON.stringify({
    Model: {
      name: "Jack"
    },
    Configuration: {
      Paragraph1: "This is a paragraph from the configs",
      Paragraph2: "TranslatePara2"
    },
    Translations: {
      TranslatePara: "This has been translated from the Translated file and my name is {{ Model.name }}",
      TranslatePara2: "This has been translated from the Translated file, via the configs, and my name is {{ Model.name }}"
    },
    ComplexList: [
      {
        Property1: "This is the value of property 1 at index 0",
        Property2: {
          "Property1": "This is a complex nested object property from index 0"
        },
        Property3: [
          {
            Property2: {
              Property1: "This is a complex nested object property from index 0, 3, 1"
            }
          },
          {
            Property2: {
              Property1: "This is a complex nested object property"
            }
          }
        ]
      },
      {
        Property1: "This is the value of property 1",
        Property2: {
          Property1: "This is a complex nested object property"
        },
        Property3: [
          {
            Property2: {
              Property1: "This is a complex nested object property"
            }
          },
          {
            Property2: {
              Property1: "This is a complex nested object property"
            }
          }
        ]
      }
    ]
  }, null, 2);

  generatedHtml = '';

  renderedHtml = '';

  ngOnInit() {


    this.engine.registerFilter('render', async (input) => {
      let model = JSON.parse(this.model);
      return this.engine.parseAndRenderSync(input, model);
    });

    this.engine.registerFilter('translate', async (input) => {
      let model = JSON.parse(this.model);
      let translations: Record<string, string> | undefined | null = model.Translations as Record<string, string>;

      if(translations === undefined || translations === null)
      {
        return '';
      }

      return translations[input];
    });

    this.engine.registerFilter('add', (input: any, arg: any) => {
      return Number(input) + Number(arg);
    });
  }


  generateHtml(): void {

    let model = JSON.parse(this.model);

    this.engine.parseAndRender(this.liquidTemplate, model).then(value =>{
      this.generatedHtml = beautifyHtml(value, {
        indent_size: 2,
        wrap_line_length: 80,
        preserve_newlines: true
      });
      this.renderedHtml = value;
    });
  }

}
