Feature: Task administration
  As a user
  I want to create, view and delete tasks
  So that I can keep track of the work I need to do

  Background:
    Given the task manager is open

  Scenario: Create a task
    When I create a task with the following details:
      | title       | Write report              |
      | date        | 2026-12-15                |
      | description | Quarterly sales summary   |
      | status      | Pending                   |
    Then the task "Write report" is saved
    And I see a confirmation message

  Scenario: Create a task without a title
    When I create a task with an empty title
    Then the task is not saved
    And I see the error "Title is required"

  Scenario: View the list of tasks
    Given the following tasks exist:
      | title        | date       | description         | status      |
      | Write report | 2026-12-15 | Quarterly summary   | Pending     |
      | Buy supplies | 2026-12-10 | Office stationery   | In progress |
    When I open the task list
    Then I see both tasks with their title, date and status

  Scenario: View the details of a task
    Given a task "Write report" exists with date "2026-12-15", description "Quarterly summary" and status "Pending"
    When I open the task "Write report"
    Then I see the title "Write report"
    And I see the date "2026-12-15"
    And I see the description "Quarterly summary"
    And I see the status "Pending"

  Scenario: Delete a task
    Given a task "Write report" exists
    When I delete the task "Write report"
    Then the task "Write report" no longer appears in the task list
