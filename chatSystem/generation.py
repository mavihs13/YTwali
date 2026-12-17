
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from dotenv import load_dotenv

load_dotenv()

llm = ChatGroq(
    model="openai/gpt-oss-20b",
    temperature=0.2
)

prompt_template = PromptTemplate(
    template="""
    Answer the question using only the given context.

    Context:
    {context}

    Question:
    {question}
    """,
    input_variables=["context", "question"]
)

chain = prompt_template | llm | StrOutputParser()


def generate_answer(context, question):

    response = chain.invoke({
        "context": context,
        "question": question
    })

    return response
